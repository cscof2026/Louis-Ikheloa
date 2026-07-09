import React from 'react';

// iOS-style icon wrapper component
export const IOSIcon = ({ icon: Icon, className = "", filled = false, ...props }: any) => {
  return (
    <Icon 
      className={`ios-icon ${filled ? 'fill-current' : ''} ${className}`} 
      strokeWidth={2.5}
      {...props} 
    />
  );
};
