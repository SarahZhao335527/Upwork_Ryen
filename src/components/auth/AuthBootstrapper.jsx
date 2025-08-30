'use client';

import { useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';

function getUserEmail(user) {
  if (!user) return null;
  return (
    user.primaryEmailAddress?.emailAddress ||
    user.emailAddresses?.[0]?.emailAddress ||
    null
  );
}

function getUserName(user) {
  if (!user) return '';
  if (user.fullName) return user.fullName;
  const parts = [user.firstName, user.lastName].filter(Boolean);
  return parts.join(' ');
}

export default function AuthBootstrapper() {
  const { isLoaded, isSignedIn, user } = useUser();
  const reportingRef = useRef(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn || !user) return;

    const clerkId = user.id;
    const reportedKey = `userReported:${clerkId}`;

    if (reportingRef.current) return;
    if (typeof window !== 'undefined' && sessionStorage.getItem(reportedKey) === '1') {
      return;
    }

    reportingRef.current = true;

    const payload = {
      action: 'create-user',
      clerk_id: clerkId,
      email: getUserEmail(user),
      name: getUserName(user),
      phone: user.primaryPhoneNumber?.phoneNumber || null,
      avatar_url: user.imageUrl || null,
      preferred_language: typeof navigator !== 'undefined' ? navigator.language : null,
      registration_source: 'client-bootstrap'
    };

    fetch('/api/user-management', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(async (res) => {
        if (res.ok && typeof window !== 'undefined') {
          sessionStorage.setItem(reportedKey, '1');
        }
      })
      .catch(() => {})
      .finally(() => {
        reportingRef.current = false;
      });
  }, [isLoaded, isSignedIn, user?.id]);

  return null;
}


