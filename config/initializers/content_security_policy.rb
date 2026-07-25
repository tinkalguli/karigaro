# frozen_string_literal: true

# Content Security Policy — defence in depth against XSS.
# Report-only in development so Vite HMR is not blocked; enforced in production.
Rails.application.configure do
  config.content_security_policy do |policy|
    policy.default_src :self
    policy.font_src    :self, :https, :data, "fonts.gstatic.com"
    policy.img_src     :self, :https, :data, "maps.gstatic.com", "maps.googleapis.com", "*.googleusercontent.com"
    policy.object_src  :none
    policy.script_src  :self, :https, "maps.googleapis.com"
    policy.style_src   :self, :https, :unsafe_inline, "fonts.googleapis.com"
    policy.connect_src :self, :https, "maps.googleapis.com"
    policy.frame_src   :self, "https://www.google.com"

    if Rails.env.development?
      # Vite HMR websocket + eval
      policy.script_src(*policy.script_src, :unsafe_eval, "http://#{ViteRuby.config.host_with_port}")
      policy.connect_src(*policy.connect_src, "ws://#{ViteRuby.config.host_with_port}",
                         "http://#{ViteRuby.config.host_with_port}")
    end
  end

  config.content_security_policy_nonce_generator = ->(_request) { SecureRandom.base64(16) }
  config.content_security_policy_nonce_directives = %w[script-src]

  # Soften to report-only until the frontend CSP is fully dialed in.
  config.content_security_policy_report_only = !Rails.env.production?
end
