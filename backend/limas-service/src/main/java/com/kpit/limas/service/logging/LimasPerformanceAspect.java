package com.kpit.limas.service.logging;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StopWatch;

/**
 * The Class LimasPerformanceAspect.
 */
@Component
@Aspect
public class LimasPerformanceAspect {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(LimasPerformanceAspect.class);

    /** comma is the place holder for comma.  */
    private char comma = ',';

    /** fullstop is the place holder for fullstop. */
    private char fullstop = '.';

    /** bracket is the place holder for open bracket. */
    private char bracket = '(';

    /** close bracket is the place holder for closed bracket. */
    private char closeBracket = ')';

    /**
     * Log time method.
     *
     * @param joinPoint the join point
     * @return the object
     */
    //@Around("execution(* com.kpit.limas..*.*(..))")
    @Around("execution(* com.kpit.limas..*Controller.*(..))")
    public Object logTimeMethod(ProceedingJoinPoint joinPoint) {

        var stopWatch = new StopWatch();
        stopWatch.start();

        Object retVal = null;
        try {
            retVal = joinPoint.proceed();
            stopWatch.stop();

            var logMessage = new StringBuilder();
            logMessage.append(joinPoint.getTarget().getClass().getName());
            logMessage.append(fullstop);
            logMessage.append(joinPoint.getSignature().getName());
            logMessage.append(bracket);
            // append args
            Object[] args = joinPoint.getArgs();
            for (Object arg : args) {
                logMessage.append(arg).append(comma);
            }
            if (args.length > 0) {
                logMessage.deleteCharAt(logMessage.length() - 1);
            }
            logMessage.append(closeBracket);
            logMessage.append(" execution time: ");
            logMessage.append(stopWatch.getTotalTimeMillis());
            logMessage.append(" ms");
            SLF4JLOGGER.info("\nLIMAS Performance Time Log {}", logMessage);
        } catch (Throwable e) {
            SLF4JLOGGER.error("Exception while performance logging", e);
        }
        return retVal;
    }
}
