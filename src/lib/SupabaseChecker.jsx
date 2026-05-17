// Temporary debug helper - DELETE THIS FILE after confirming Supabase works
// Add <SupabaseChecker /> anywhere in your app temporarily to see what URL is being used

export const SupabaseChecker = () => {
  const url = process.env.REACT_APP_SUPABASE_URL;
  const key = process.env.REACT_APP_SUPABASE_ANON_KEY;

  const urlOk = url && url.startsWith('https://') && url.includes('.supabase.co');
  const keyOk = key && key.startsWith('eyJ') && key.length > 100;

  return (
    <div style={{
      position: 'fixed', bottom: 80, left: 16, right: 16, zIndex: 9999,
      background: '#111', border: '1px solid #333', borderRadius: 12,
      padding: 16, fontSize: 12, fontFamily: 'monospace'
    }}>
      <div style={{ fontWeight: 700, marginBottom: 8, color: '#fff' }}>🔍 Supabase Config Check</div>
      <div style={{ color: urlOk ? '#22c55e' : '#ef4444', marginBottom: 4 }}>
        {urlOk ? '✅' : '❌'} URL: {url || 'MISSING'}
      </div>
      <div style={{ color: keyOk ? '#22c55e' : '#ef4444' }}>
        {keyOk ? '✅' : '❌'} Key: {key ? key.substring(0, 20) + '...' : 'MISSING'}
      </div>
      {(!urlOk || !keyOk) && (
        <div style={{ marginTop: 8, color: '#f59e0b', lineHeight: 1.5 }}>
          ⚠️ Check your .env file — make sure it has:<br />
          REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co<br />
          REACT_APP_SUPABASE_ANON_KEY=eyJ...
        </div>
      )}
    </div>
  );
};
