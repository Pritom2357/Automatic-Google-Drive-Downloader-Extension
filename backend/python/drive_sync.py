import sys
import json
import os
import requests
from pathlib import Path
from datetime import datetime

# Script's locations for the CRUD operation
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

CONFIG_FILE = os.path.join(SCRIPT_DIR, 'sync_state.json')
LOG_FILE = os.path.join(SCRIPT_DIR, 'sync_log.txt')
PROGRESS_FILE = os.path.join(SCRIPT_DIR, 'sync_progress.json')
CONTROL_FILE = os.path.join(SCRIPT_DIR, 'sync_control.json')

def log_message(message):
    """Append message to log file"""
    with open(LOG_FILE, 'a', encoding='utf-8') as f:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        f.write(f"[{timestamp}] {message}\n")

def load_state():
    """Load sync state"""
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, 'r') as f:
                content = f.read().strip()
                if content:  
                    return json.loads(content)
        except (json.JSONDecodeError, Exception) as e:
            sys.stderr.write(f"Warning: Could not load state file: {e}\n")
            sys.stderr.write(f"Starting with fresh state\n")
    return {'files': {}}

def save_state(state):
    """Save sync state"""
    with open(CONFIG_FILE, 'w') as f:
        json.dump(state, f, indent=2)

def check_control():
    """Check for pause/skip control signals"""
    if os.path.exists(CONTROL_FILE):
        try:
            with open(CONTROL_FILE, 'r') as f:
                control_data = json.load(f)
                return control_data.get('action', 'none')
        except:
            return 'none'
    return 'none'

def clear_control():
    """Clear control signal after processing"""
    if os.path.exists(CONTROL_FILE):
        os.remove(CONTROL_FILE)

def update_progress(current_file, current_index, total_files, file_progress=0):
    """Update progress file for real-time tracking"""
    progress_data = {
        'currentFile': current_file,
        'currentIndex': current_index,
        'totalFiles': total_files,
        'fileProgress': file_progress,
        'timestamp': datetime.now().isoformat()
    }
    with open(PROGRESS_FILE, 'w') as f:
        json.dump(progress_data, f)
    # immediate emmiting for immediate update on progress bar, boss
    sys.stderr.write(f"PROGRESS: {json.dumps(progress_data)}\n")

def download_file(file_id, access_token, destination, file_name, current_index, total_files):
    """Download file from Google Drive with progress tracking"""
    import sys
    sys.stderr.write(f"Downloading file to: {destination}\n")
    
    url = f'https://www.googleapis.com/drive/v3/files/{file_id}?alt=media'
    headers = {'Authorization': f'Bearer {access_token}'}
    
    sys.stderr.write(f"Making request to: {url}\n")
    response = requests.get(url, headers=headers, stream=True)
    response.raise_for_status()
    
    # always creates a directory
    dest_dir = os.path.dirname(destination)
    if dest_dir:
        sys.stderr.write(f"Creating directory: {dest_dir}\n")
        os.makedirs(dest_dir, exist_ok=True)
    
    # Download with progress
    total_size = int(response.headers.get('content-length', 0))
    downloaded = 0
    
    sys.stderr.write(f"Starting file write to: {destination}\n")
    paused = False
    with open(destination, 'wb') as f:
        for chunk in response.iter_content(chunk_size=8192):
            # Check for control signals
            control = check_control()
            
            if control == 'skip':
                sys.stderr.write(f"SKIP signal received for {file_name}\n")
                clear_control()
                raise Exception('SKIPPED')
            
            if control == 'pause':
                if not paused:
                    sys.stderr.write(f"PAUSE signal received, waiting...\n")
                    paused = True
                import time
                time.sleep(0.5)
                continue
            else:
                if paused:
                    sys.stderr.write(f"RESUME signal received\n")
                    paused = False
            
            if chunk:
                f.write(chunk)
                downloaded += len(chunk)
                # Progress is updated on each each 100kb, you can tune it as your need
                if total_size > 0 and downloaded % 102400 < 8192:
                    progress_percent = int((downloaded / total_size) * 100)
                    update_progress(file_name, current_index, total_files, progress_percent)
    
    # Final progress update - it is just downloaded files/total files
    update_progress(file_name, current_index, total_files, 100)
    sys.stderr.write(f"Download complete: {downloaded} bytes written to {destination}\n")
    return downloaded

def sync_files(files, local_path, access_token):
    """Sync files from Drive to local"""
    state = load_state()
    
    new_files = []
    updated_files = []
    skipped_files = []
    errors = []
    
    total_files = len(files)
    current_index = 0
    
    for file_info in files:
        file_id = file_info['id']
        file_path = file_info['path']
        modified_time = file_info['modifiedTime']
        
        local_file_path = os.path.join(local_path, file_path)
        
        # Check if file exists locally AND in state
        file_exists_locally = os.path.exists(local_file_path)
        
        # If file is in state but doesn't exist locally, it was deleted - re-download it (call it a patch for deletion)
        if file_id in state['files']:
            if not file_exists_locally:
                # File was deleted locally, need to re-download
                new_files.append(file_path)
                log_message(f"📥 Re-downloading (file was deleted): {file_path}")
            elif state['files'][file_id]['modifiedTime'] == modified_time:
                # File exists and is up to date
                skipped_files.append(file_path)
                log_message(f"⏭️ Skipped (up to date): {file_path}")
                continue
            else:
                # File exists but needs update
                updated_files.append(file_path)
                log_message(f"🔄 Updating: {file_path}")
        else:
            # New file
            new_files.append(file_path)
            log_message(f"📥 Downloading: {file_path}")
        
        # Download file
        try:
            current_index += 1
            update_progress(file_path, current_index, total_files, 0)
            bytes_downloaded = download_file(file_id, access_token, local_file_path, file_path, current_index, total_files)
            
            state['files'][file_id] = {
                'path': file_path,
                'modifiedTime': modified_time,
                'localPath': local_file_path,
                'size': file_info.get('size', 0),
                'lastSync': datetime.now().isoformat()
            }
            
            log_message(f"✅ Downloaded: {file_path} ({bytes_downloaded} bytes)")
            
        except Exception as e:
            if str(e) == 'SKIPPED':
                skipped_files.append(file_path)
                log_message(f"⏭️ Skipped by user: {file_path}")
            else:
                error_msg = f"{file_path}: {str(e)}"
                errors.append(error_msg)
                log_message(f"❌ Error: {error_msg}")
    
    # Clear progress file
    if os.path.exists(PROGRESS_FILE):
        os.remove(PROGRESS_FILE)
    
    # Save state
    save_state(state)
    
    return {
        'newFiles': new_files,
        'updatedFiles': updated_files,
        'skippedFiles': skipped_files,
        'errors': errors,
        'totalProcessed': len(files)
    }

def main():
    """Main entry point"""
    try:
        # IMPORTANT: logging to stderr, so it doesn't interfere with the json progress. Nothing to be afraid of.
        import sys
        sys.stderr.write(f"Python script started\n")
        sys.stderr.write(f"Number of arguments: {len(sys.argv)}\n")
        
        input_data = json.loads(sys.argv[1])
        
        files = input_data['files']
        local_path = input_data['localPath']
        access_token = input_data['accessToken']
        
        sys.stderr.write(f"Files to process: {len(files)}\n")
        sys.stderr.write(f"Local path: {local_path}\n")
        sys.stderr.write(f"Access token length: {len(access_token) if access_token else 0}\n")
        
        # Execute sync
        sys.stderr.write(f"Starting sync_files...\n")
        result = sync_files(files, local_path, access_token)
        sys.stderr.write(f"Sync complete. Result: {result}\n")
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        sys.stderr.write(f"ERROR in main: {str(e)}\n")
        import traceback
        sys.stderr.write(traceback.format_exc())
        
        error_result = {
            'error': str(e),
            'newFiles': [],
            'updatedFiles': [],
            'skippedFiles': [],
            'errors': [str(e)]
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == '__main__':
    main()
