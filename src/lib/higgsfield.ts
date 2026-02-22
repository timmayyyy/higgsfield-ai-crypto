const BASE_URL = 'https://platform.higgsfield.ai';

function getAuthHeaders(): HeadersInit {
  const keyId = process.env.HIGGSFIELD_API_KEY_ID;
  const keySecret = process.env.HIGGSFIELD_API_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error('Higgsfield API keys not configured');
  return {
    'Authorization': `Key ${keyId}:${keySecret}`,
    'Content-Type': 'application/json',
    'User-Agent': 'higgsfield-server-js/2.0',
  };
}

export async function submitGeneration(params: {
  model: string;
  prompt: string;
  negativePrompt?: string;
  imageUrl: string;
  duration?: number;
}): Promise<{ id: string }> {
  const res = await fetch(`${BASE_URL}/v1/image2video/dop`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      params: {
        model: params.model,
        prompt: params.prompt,
        negative_prompt: params.negativePrompt,
        input_images: [{
          type: 'image_url',
          image_url: params.imageUrl,
        }],
        duration: params.duration || 5,
      },
    }),
  });
  if (!res.ok) {
    const raw = await res.text();
    // Truncate — error responses can be huge if they echo back base64 payloads
    const error = raw.length > 500 ? raw.slice(0, 500) + '… (truncated)' : raw;
    throw new Error(`Higgsfield API error: ${res.status} - ${error}`);
  }
  const data = await res.json();
  return { id: data.request_id || data.id };
}

export async function getGenerationStatus(id: string): Promise<{
  id: string;
  status: string;
  result_url?: string;
  error?: string;
}> {
  const res = await fetch(`${BASE_URL}/requests/${id}/status`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Higgsfield API error: ${res.status} - ${error}`);
  }
  const data = await res.json();

  // Normalize status to our enum
  const statusMap: Record<string, string> = {
    queued: 'Queued',
    in_progress: 'InProgress',
    completed: 'Completed',
    failed: 'Failed',
    nsfw: 'Failed',
  };

  const resultUrl = data.video?.url || data.images?.[0]?.url;

  return {
    id: data.request_id || id,
    status: statusMap[data.status] || data.status,
    result_url: resultUrl,
    error: data.status === 'failed' ? (data.error || 'Generation failed') :
           data.status === 'nsfw' ? 'Content flagged as NSFW — credits refunded' : undefined,
  };
}

export async function uploadImage(imageBuffer: Uint8Array, filename: string): Promise<{ url: string }> {
  const { createClient } = await import('@supabase/supabase-js');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase credentials not configured');

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Generate unique filename to avoid collisions
  const ext = filename.split('.').pop()?.toLowerCase() || 'png';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `uploads/${uniqueName}`;

  const { error } = await supabase.storage
    .from('images')
    .upload(path, imageBuffer, {
      contentType: ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg'
        : ext === 'webp' ? 'image/webp'
        : ext === 'gif' ? 'image/gif'
        : 'image/png',
      upsert: false,
    });

  if (error) throw new Error(`Image upload failed: ${error.message}`);

  const { data: urlData } = supabase.storage
    .from('images')
    .getPublicUrl(path);

  return { url: urlData.publicUrl };
}
