const host = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : 'localhost'
module.exports = { images: { remotePatterns: [{ protocol: 'https', hostname: host }] } }
