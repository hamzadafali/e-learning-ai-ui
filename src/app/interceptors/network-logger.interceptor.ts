import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { tap, catchError, throwError } from 'rxjs';

export const networkLoggerInterceptor: HttpInterceptorFn = (req, next) => {
  const startTime = performance.now();

  // Log request details
  console.group(`🌐 HTTP Request: ${req.method} ${req.url}`);
  console.log('📡 Remote Address:', req.url);
  console.log('📋 Headers:', {
    ...req.headers.keys().reduce((acc, key) => {
      acc[key] = req.headers.get(key);
      return acc;
    }, {} as Record<string, string | null>)
  });
  console.log('⏰ Timestamp:', new Date().toISOString());
  console.groupEnd();

  return next(req).pipe(
    tap(event => {
      const duration = performance.now() - startTime;
      console.group(`✅ HTTP Response: ${req.method} ${req.url}`);
      console.log('⏱️ Duration:', `${duration.toFixed(2)}ms`);
      console.log('📦 Event:', event);
      console.groupEnd();
    }),
    catchError((error: HttpErrorResponse) => {
      const duration = performance.now() - startTime;
      console.group(`❌ HTTP Error: ${req.method} ${req.url}`);
      console.log('⏱️ Duration:', `${duration.toFixed(2)}ms`);
      console.log('🔴 Status:', error.status);
      console.log('📝 Message:', error.message);
      console.log('🔍 Error Details:', error);
      console.groupEnd();

      return throwError(() => error);
    })
  );
};
