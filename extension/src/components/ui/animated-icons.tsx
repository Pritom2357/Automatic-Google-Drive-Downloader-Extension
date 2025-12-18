import { cn } from "@/lib/utils";
import type { HTMLMotionProps, Variants } from "framer-motion";
import { motion, useAnimation, useReducedMotion } from "framer-motion";
import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";

// ==================== Icons are downloaded in here ====================
export interface DownloadIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface DownloadIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const DownloadIcon = forwardRef<DownloadIconHandle, DownloadIconProps>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 24,
      duration = 1,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () =>
          reduced ? controls.start("normal") : controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) controls.start("animate");
        else onMouseEnter?.(e as any);
      },
      [controls, reduced, isAnimated, onMouseEnter],
    );

    const handleLeave = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) controls.start("normal");
        else onMouseLeave?.(e as any);
      },
      [controls, onMouseLeave],
    );

    const shaftVariants: Variants = {
      normal: { strokeDashoffset: 0, opacity: 1 },
      animate: {
        strokeDashoffset: [30, 0],
        opacity: [0.4, 1],
        transition: {
          duration: 0.6 * duration,
          ease: "easeInOut" as const,
        },
      },
    };

    const headVariants: Variants = {
      normal: { y: 0, opacity: 1, scale: 1 },
      animate: {
        y: [-2, 2, 0],
        scale: [1, 1.05, 1],
        opacity: [0.6, 1],
        transition: {
          duration: 0.6 * duration,
          ease: "easeInOut" as const,
          delay: 0.05,
        },
      },
    };

    const trayVariants: Variants = {
      normal: { strokeDashoffset: 0, opacity: 1 },
      animate: {
        strokeDashoffset: [60, 0],
        opacity: [0.3, 1],
        transition: {
          duration: 0.6 * duration,
          ease: "easeInOut" as const,
          delay: 0.1,
        },
      },
    };

    const groupPulse: Variants = {
      normal: { scale: 1 },
      animate: {
        scale: [1, 1.02, 1],
        transition: {
          duration: 0.6 * duration,
          ease: "easeInOut" as const,
        },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-download-icon lucide-download"
        >
          <motion.g variants={groupPulse} initial="normal" animate={controls}>
            <motion.path
              d="M12 3v12"
              strokeDasharray="30"
              strokeDashoffset="30"
              variants={shaftVariants}
              initial="normal"
              animate={controls}
            />
            <motion.path
              d="m7 10 5 5 5-5"
              variants={headVariants}
              initial="normal"
              animate={controls}
            />
            <motion.path
              d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
              strokeDasharray="60"
              strokeDashoffset="60"
              variants={trayVariants}
              initial="normal"
              animate={controls}
            />
          </motion.g>
        </motion.svg>
      </motion.div>
    );
  },
);

DownloadIcon.displayName = "DownloadIcon";

// ==================== Login Icon ====================
export interface LoginIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface LoginIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const LoginIcon = forwardRef<LoginIconHandle, LoginIconProps>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 28,
      duration = 1,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () =>
          reduced ? controls.start("normal") : controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) controls.start("animate");
        else onMouseEnter?.(e as any);
      },
      [controls, reduced, isAnimated, onMouseEnter],
    );

    const handleLeave = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) controls.start("normal");
        else onMouseLeave?.(e as any);
      },
      [controls, onMouseLeave],
    );

    const iconVariants: Variants = {
      normal: { scale: 1, rotate: 0 },
      animate: {
        scale: [1, 1.1, 0.95, 1],
        rotate: [0, -3, 2, 0],
        transition: {
          duration: 0.9 * duration,
          ease: "easeInOut",
        },
      },
    };

    const arrowVariants: Variants = {
      normal: { x: 0, opacity: 1 },
      animate: {
        x: [-8, 2, 0],
        opacity: [0, 1, 1],
        transition: {
          duration: 0.6 * duration,
          ease: "easeOut",
        },
      },
    };

    const doorVariants: Variants = {
      normal: { pathLength: 1 },
      animate: {
        pathLength: [0, 1],
        transition: {
          duration: 0.7 * duration,
          ease: "easeInOut",
          delay: 0.1,
        },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
          variants={iconVariants}
        >
          <motion.path d="m10 17 5-5-5-5" variants={arrowVariants} />
          <motion.path d="M15 12H3" variants={arrowVariants} />

          <motion.path
            d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
            variants={doorVariants}
          />
        </motion.svg>
      </motion.div>
    );
  },
);

LoginIcon.displayName = "LoginIcon";

// ==================== Moon Icon ====================
export interface MoonIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface MoonIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const MoonIcon = forwardRef<MoonIconHandle, MoonIconProps>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 24,
      duration = 1,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () =>
          reduced ? controls.start("normal") : controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) controls.start("animate");
        else onMouseEnter?.(e as any);
      },
      [controls, reduced, isAnimated, onMouseEnter],
    );

    const handleLeave = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) {
          controls.start("normal");
        } else {
          onMouseLeave?.(e);
        }
      },
      [controls, onMouseLeave],
    );

    const pathVariant: Variants = {
      normal: { rotate: 0, scale: 1, opacity: 1 },
      animate: {
        rotate: [0, -10, 6, 0],
        scale: [1, 1.03, 1.01, 1],
        opacity: [1, 0.94, 0.98, 1],
        transition: { duration, ease: "easeInOut", repeat: 0 },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
        >
          <motion.path
            d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
            variants={pathVariant}
          />
        </motion.svg>
      </motion.div>
    );
  },
);

MoonIcon.displayName = "MoonIcon";

// ==================== Sun Icon ====================
export interface SunIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface SunIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const SunIcon = forwardRef<SunIconHandle, SunIconProps>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 24,
      duration = 0.9,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () =>
          reduced ? controls.start("normal") : controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) controls.start("animate");
        else onMouseEnter?.(e as any);
      },
      [controls, reduced, isAnimated, onMouseEnter],
    );

    const handleLeave = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) {
          controls.start("normal");
        } else {
          onMouseLeave?.(e);
        }
      },
      [controls, onMouseLeave],
    );

    const svgVariant: Variants = {
      normal: { rotate: 0 },
      animate: {
        rotate: [0, 15, -15, 0],
        transition: { duration: 0.9 * duration, ease: "easeOut", repeat: 0 },
      },
    };
    const centerVariant: Variants = {
      normal: { scale: 1, opacity: 1 },
      animate: {
        scale: [1, 1.14, 1.05, 1],
        opacity: [1, 0.95, 0.98, 1],
        transition: { duration: 0.9 * duration, ease: "easeOut", repeat: 0 },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
          variants={svgVariant}
        >
          <motion.circle cx="12" cy="12" r="4" variants={centerVariant} />
          <motion.path d="M12 2v2" />
          <motion.path d="M12 20v2" />
          <motion.path d="m4.93 4.93 1.41 1.41" />
          <motion.path d="m17.66 17.66 1.41 1.41" />
          <motion.path d="M2 12h2" />
          <motion.path d="M20 12h2" />
          <motion.path d="m6.34 17.66-1.41 1.41" />
          <motion.path d="m19.07 4.93-1.41 1.41" />
        </motion.svg>
      </motion.div>
    );
  },
);

SunIcon.displayName = "SunIcon";

// ==================== CircleCheckBig Icon ====================
export interface CircleCheckBigIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface CircleCheckBigIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const CircleCheckBigIcon = forwardRef<
  CircleCheckBigIconHandle,
  CircleCheckBigIconProps
>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 24,
      duration = 1,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const tickControls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () => {
          if (reduced) {
            controls.start("normal");
            tickControls.start("normal");
          } else {
            controls.start("animate");
            tickControls.start("animate");
          }
        },
        stopAnimation: () => {
          controls.start("normal");
          tickControls.start("normal");
        },
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) {
          controls.start("animate");
          tickControls.start("animate");
        } else {
          onMouseEnter?.(e as any);
        }
      },
      [controls, tickControls, reduced, onMouseEnter, isAnimated],
    );

    const handleLeave = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) {
          controls.start("normal");
          tickControls.start("normal");
        } else {
          onMouseLeave?.(e as any);
        }
      },
      [controls, tickControls, onMouseLeave],
    );

    const svgVariants: Variants = {
      normal: { scale: 1 },
      animate: {
        scale: [1, 1.05, 0.98, 1],
        transition: {
          duration: 1 * duration,
          ease: [0.42, 0, 0.58, 1],
        },
      },
    };

    const circleVariants: Variants = {
      normal: { pathLength: 1, opacity: 1 },
      animate: { pathLength: 1, opacity: 1 },
    };

    const tickVariants: Variants = {
      normal: { pathLength: 1, opacity: 1 },
      animate: {
        pathLength: [0, 1],
        opacity: 1,
        transition: {
          duration: 0.8 * duration,
          ease: [0.42, 0, 0.58, 1],
        },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
          variants={svgVariants}
        >
          <motion.path
            d="M21.801 10A10 10 0 1 1 17 3.335"
            variants={circleVariants}
            initial="normal"
          />
          <motion.path
            d="m9 11 3 3L22 4"
            animate={tickControls}
            initial="normal"
            variants={tickVariants}
          />
        </motion.svg>
      </motion.div>
    );
  },
);

CircleCheckBigIcon.displayName = "CircleCheckBigIcon";

// ==================== ListChevronsUpDown Icon ====================
export interface ListChevronsUpDownIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface ListChevronsUpDownIconProps extends HTMLMotionProps<"div"> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
}

export const ListChevronsUpDownIcon = forwardRef<
  ListChevronsUpDownIconHandle,
  ListChevronsUpDownIconProps
>(
  (
    {
      onMouseEnter,
      onMouseLeave,
      className,
      size = 24,
      duration = 0.9,
      isAnimated = true,
      ...props
    },
    ref,
  ) => {
    const controls = useAnimation();
    const reduced = useReducedMotion();
    const isControlled = useRef(false);

    useImperativeHandle(ref, () => {
      isControlled.current = true;
      return {
        startAnimation: () =>
          reduced ? controls.start("normal") : controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleEnter = useCallback(
      (e?: React.MouseEvent<HTMLDivElement>) => {
        if (!isAnimated || reduced) return;
        if (!isControlled.current) controls.start("animate");
        else onMouseEnter?.(e as any);
      },
      [controls, reduced, isAnimated, onMouseEnter],
    );

    const handleLeave = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isControlled.current) {
          controls.start("normal");
        } else {
          onMouseLeave?.(e);
        }
      },
      [controls, onMouseLeave],
    );

    const lineVariant: Variants = {
      normal: { x: 0, opacity: 1 },
      animate: {
        x: [0, -2, 2, 0],
        opacity: [1, 0.9, 0.9, 1],
        transition: {
          duration: 0.75 * duration,
          ease: "easeInOut",
          repeat: 0,
        },
      },
    };

    const topChevron: Variants = {
      normal: { y: 0, opacity: 1, rotate: 0 },
      animate: {
        y: [0, -4, -2, 0],
        rotate: [0, -4, -2, 0],
        opacity: [1, 0.9, 0.95, 1],
        transition: {
          duration: 0.9 * duration,
          ease: "easeOut",
          repeat: 0,
          delay: 0.04,
        },
      },
    };

    const bottomChevron: Variants = {
      normal: { y: 0, opacity: 1, rotate: 0 },
      animate: {
        y: [0, 4, 2, 0],
        rotate: [0, 4, 2, 0],
        opacity: [1, 0.9, 0.95, 1],
        transition: {
          duration: 0.9 * duration,
          ease: "easeOut",
          repeat: 0,
          delay: 0.12,
        },
      },
    };

    return (
      <motion.div
        className={cn("inline-flex items-center justify-center", className)}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
        >
          <motion.path d="M3 5h8" variants={lineVariant} stroke="currentColor" />
          <motion.path
            d="M3 12h8"
            variants={lineVariant}
            stroke="currentColor"
            transition={{ delay: 0.06 }}
          />
          <motion.path
            d="M3 19h8"
            variants={lineVariant}
            stroke="currentColor"
            transition={{ delay: 0.12 }}
          />
          <motion.path
            d="m15 8 3-3 3 3"
            variants={topChevron}
            stroke="currentColor"
          />
          <motion.path
            d="m15 16 3 3 3-3"
            variants={bottomChevron}
            stroke="currentColor"
          />
        </motion.svg>
      </motion.div>
    );
  },
);

ListChevronsUpDownIcon.displayName = "ListChevronsUpDownIcon";
