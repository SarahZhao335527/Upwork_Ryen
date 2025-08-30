'use client';

import { useCallback } from 'react';
import { useUser } from '@clerk/nextjs';

export function useTrackAction() {
  const { isSignedIn, user } = useUser();
  
  const trackAction = useCallback(async (actionType, description, additionalData = {}) => {
    try {
      // 构建行为数据
      const actionData = {
        action_type: actionType,
        description,
        page_url: typeof window !== 'undefined' ? window.location.href : null,
        additional_data: {
          ...additionalData,
          is_signed_in: isSignedIn,
          user_email: isSignedIn ? user.primaryEmailAddress?.emailAddress : null,
        }
      };
      
      // 发送到API
      const response = await fetch('/api/user-actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(actionData),
      });
      
      if (!response.ok) {
        console.error('Failed to track action:', await response.text());
      }
      
      return response.ok;
    } catch (error) {
      console.error('Error tracking action:', error);
      return false;
    }
  }, [isSignedIn, user]);
  
  return trackAction;
} 