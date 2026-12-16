/** List/card queries must not pull body_html — it dominates payload size. */
export const CONTENT_FEED_COLUMNS =
  "id, external_id, title, description, body_preview, content_type, source, author_name, author_url, author_avatar_url, original_url, thumbnail_url, published_at, retrieved_at, access_status, topics, tags, content_lane, reading_time_minutes, engagement, is_active";
