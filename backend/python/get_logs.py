import os

LOG_FILE = 'sync_log.txt'

def get_logs():
    """Read and return log contents"""
    if os.path.exists(LOG_FILE):
        with open(LOG_FILE, 'r', encoding='utf-8') as f:
            return f.read()
    return "No logs available"

if __name__ == '__main__':
    print(get_logs())
