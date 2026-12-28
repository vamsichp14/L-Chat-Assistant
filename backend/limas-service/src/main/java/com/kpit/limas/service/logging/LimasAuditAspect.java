package com.kpit.limas.service.logging;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * The Class LimasAuditAspect.
 */
@Component
@Aspect
public class LimasAuditAspect {
    
    /**
     * Log transaction.
     *
     * @param joinPoint the join point
     * @return the object
     * @throws Throwable the throwable
     */
    // @Around("execution(* com.kpit.limas..*.save(..))")
    public Object logTransaction(ProceedingJoinPoint joinPoint) {
        return SecurityContextHolder.getContext().getAuthentication().getDetails();
    }
}
