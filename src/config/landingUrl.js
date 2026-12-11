const defaultLandingUrl = import.meta.env.PROD ? 'https://www.messafy.org' : 'http://localhost:4321'

export const LANDING_URL = import.meta.env.VITE_LANDING_URL?.trim() || defaultLandingUrl
