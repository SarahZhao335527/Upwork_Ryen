'use server'

import {cookies, headers} from 'next/headers'

const COOKIE_NAME = 'NEXT_LOCALE'
const locales = ['zh', 'en']
const defaultLocale = 'en'

export async function getUserLocale() {
  const locale = (await cookies()).get(COOKIE_NAME)?.value
  if(locale) return locale
  
  const acceptLanguage = (await headers()).get('accept-language')
  const parsedLocale = acceptLanguage?.split(',')[0].split('-')[0]
  return locales.includes(parsedLocale) ? parsedLocale : defaultLocale
}

export async function getLocale() {
  return (await cookies()).get(COOKIE_NAME)?.value || defaultLocale
}

export async function setLocale(locale) {
  (await cookies()).set(COOKIE_NAME, locale)
}