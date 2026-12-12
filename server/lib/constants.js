// values used in more than one place; the client keeps the category list too
export const CATEGORIES = ['internship', 'job', 'scholarship', 'event', 'other']
export const STATUSES = ['none', 'saved', 'applied', 'interview', 'rejected']
export const SYNC_DAYS = Number(process.env.SYNC_DAYS) || 14 // set SYNC_DAYS in .env for a longer window, only for labelling
export const SYNC_TERMS =
  'internship OR intern OR job OR hiring OR scholarship OR fellowship OR event OR workshop OR "apply by" OR deadline'
export const BATCH_SIZE = 10 // messages fetched at the same time, small to stay under Gmail rate limits
export const MAX_MESSAGES = 1000
export const SNIPPET_LENGTH = 200
export const CV_MAX_BYTES = 2 * 1024 * 1024
