(function () {
  const config = window.QFEST_SUPABASE_CONFIG;
  const sdk = window.supabase;
  const configReady = Boolean(config && config.url && config.anonKey);
  const configured = Boolean(configReady && sdk);
  const unavailableReason = !configReady
    ? 'URL dan anon key Supabase belum diisi.'
    : !sdk
      ? 'SDK Supabase gagal dimuat; periksa koneksi internet.'
      : '';
  const client = configured
    ? sdk.createClient(config.url, config.anonKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true
        }
      })
    : null;

  function requireClient() {
    if (!client) {
      throw new Error('Backend Supabase belum dikonfigurasi.');
    }
    return client;
  }

  window.QFestBackend = Object.freeze({
    configured: configured,
    unavailableReason: unavailableReason,
    getCurrentUser: function () {
      return requireClient().auth.getUser();
    },
    getProfile: function (userId) {
      return requireClient()
        .from('profiles')
        .select('id, full_name, institution, avatar, created_at')
        .eq('id', userId)
        .maybeSingle();
    },
    getXpEvents: function (userId) {
      return requireClient()
        .from('xp_ledger')
        .select('event_type, xp_amount, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });
    },
    getMemories: function () {
      return requireClient()
        .from('memories')
        .select('x, y, name, caption, note, media_type, media_path, created_by, created_at')
        .order('created_at', { ascending: true });
    },
    uploadMemoryMedia: function (file, path) {
      return requireClient()
        .storage
        .from('qfest-memories')
        .upload(path, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false
        });
    },
    getMemoryPublicUrl: function (path) {
      return requireClient()
        .storage
        .from('qfest-memories')
        .getPublicUrl(path)
        .data
        .publicUrl;
    },
    createMemory: function (memory) {
      return requireClient()
        .from('memories')
        .insert(memory)
        .select('x, y, name, caption, note, media_type, media_path, created_by, created_at')
        .single();
    },
    sendEmailOtp: function (email, metadata) {
      return requireClient().auth.signInWithOtp({
        email: email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.origin + window.location.pathname,
          data: metadata
        }
      });
    },
    updateProfile: async function (profile) {
      const current = await requireClient().auth.getUser();
      if (current.error) return { data: null, error: current.error };
      if (!current.data.user) {
        return { data: null, error: new Error('Sesi login tidak ditemukan.') };
      }

      return requireClient()
        .from('profiles')
        .update({
          full_name: profile.full_name,
          institution: profile.institution,
          avatar: profile.avatar
        })
        .eq('id', current.data.user.id)
        .select('id, full_name, institution, avatar, created_at')
        .single();
    },
    awardHtmlExpressMission: function (missionId, code) {
      return requireClient().functions.invoke('award-xp', {
        body: { missionId: missionId, code: code }
      });
    },
    signOut: function () {
      return requireClient().auth.signOut();
    },
    onAuthStateChange: function (callback) {
      return requireClient().auth.onAuthStateChange(callback);
    }
  });
})();
