# frozen_string_literal: true

# Sentry-ready error tracking hook. When SENTRY_DSN is set, load the SDK
# (add `gem "sentry-ruby"` + `gem "sentry-rails"` to the Gemfile) and
# uncomment the block below. Until then we log unhandled exceptions at error
# level so nothing is silently swallowed.

# if ENV["SENTRY_DSN"].present?
#   Sentry.init do |config|
#     config.dsn = ENV["SENTRY_DSN"]
#     config.breadcrumbs_logger = %i[active_support_logger http_logger]
#     config.traces_sample_rate = ENV.fetch("SENTRY_TRACES_SAMPLE_RATE", "0.1").to_f
#     config.environment = Rails.env
#   end
# end

Rails.application.config.after_initialize do
  Rails.logger.info("[karigaro] boot env=#{Rails.env} job_adapter=#{ActiveJob::Base.queue_adapter_name}")
end
