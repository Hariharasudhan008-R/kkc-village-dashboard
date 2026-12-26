-- v2.8.0: Add Weather & Farming Advisory, Village Officials Directory & Community Quick Poll
-- Purely additive JSONB merge into public.site_content (id = 'site'); preserves all existing village data.
UPDATE public.site_content
SET
  content = content
    || jsonb_build_object('appVersion', '2.8.0')
    || CASE
      WHEN content ? 'weatherAdvisory' THEN '{}'::jsonb
      ELSE jsonb_build_object(
        'weatherAdvisory', jsonb_build_object(
          'enabled', true,
          'title', '🌤️ Weather & Farming Advisory',
          'badge', 'Good Field Day',
          'temp', '29°C • Partly Cloudy',
          'meta', 'Humidity 68% • Light Breeze • Low Rain Chance',
          'tip', 'Favourable conditions for morning irrigation and daily village travel.'
        )
      )
    END
    || CASE
      WHEN content ? 'officials' THEN '{}'::jsonb
      ELSE jsonb_build_object(
        'officials', jsonb_build_array(
          jsonb_build_object(
            'name', 'Karuppukurichi Panchayat Office',
            'role', 'Village Panchayat',
            'phone', '',
            'hours', 'Mon–Sat • 10:00 AM – 5:00 PM'
          ),
          jsonb_build_object(
            'name', 'Avudaiyarkovil Taluk / VAO',
            'role', 'Revenue & Village Officer',
            'phone', '',
            'hours', 'Mon–Fri • 10:00 AM – 5:00 PM'
          ),
          jsonb_build_object(
            'name', 'Village Drinking Water Operator',
            'role', 'Water Supply Support',
            'phone', '',
            'hours', 'Morning & Evening Slots'
          )
        )
      )
    END
    || CASE
      WHEN content ? 'communityPoll' THEN '{}'::jsonb
      ELSE jsonb_build_object(
        'communityPoll', jsonb_build_object(
          'enabled', true,
          'badge', 'Community Poll',
          'question', 'Which village update matters most to you?',
          'options', jsonb_build_array(
            'Bus Timing Alerts',
            'Water Supply Notices',
            'Festival & Event Updates',
            'Power Cut & EB Alerts'
          ),
          'note', 'Your selection is saved privately on this device.'
        )
      )
    END,
  updated_at = now()
WHERE id = 'site';
