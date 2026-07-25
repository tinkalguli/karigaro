# frozen_string_literal: true

# Sidekiq is the production Active Job adapter. Development/test use
# :async / :test so the app boots without Redis. Point REDIS_URL at a
# Redis instance and set ACTIVE_JOB_ADAPTER=sidekiq to enable it.
require "sidekiq"

Sidekiq.configure_server do |config|
  config.redis = { url: ENV.fetch("REDIS_URL", "redis://localhost:6379/0") }
end

Sidekiq.configure_client do |config|
  config.redis = { url: ENV.fetch("REDIS_URL", "redis://localhost:6379/0") }
end
