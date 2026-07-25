source "https://rubygems.org"

# --- Core framework ---
gem "rails", "~> 8.0.5"
gem "propshaft"          # Modern asset pipeline (static assets only; JS/CSS handled by Vite)
gem "pg", "~> 1.1"       # PostgreSQL
gem "puma", ">= 5.0"     # App server
gem "bootsnap", require: false

# --- Frontend integration ---
gem "vite_rails", "~> 3.0" # Serves the React (Vite) app from within Rails

# --- Authentication & authorization ---
gem "bcrypt", "~> 3.1.7" # has_secure_password
gem "jwt", "~> 2.9"      # Token-based auth for the admin API

# --- API layer ---
gem "blueprinter", "~> 1.1" # Fast, simple JSON serializers
gem "pagy", "~> 9.3"        # Pagination
gem "rack-cors", "~> 2.0"   # CORS (same-origin by default; configurable)

# --- Background jobs ---
gem "sidekiq", "~> 8.0"          # Redis-backed job processing (Active Job adapter)
gem "connection_pool", "~> 2.4"  # Pinned: 3.x needs Ruby >= 3.3.1 (parser bug in 3.3.0)

# --- File uploads ---
gem "image_processing", "~> 1.2" # Active Storage variants (booking photos)

# --- Security ---
gem "rack-attack", "~> 6.7" # Throttling & rate limiting

# --- Misc ---
gem "tzinfo-data", platforms: %i[windows jruby]

group :development, :test do
  gem "debug", platforms: %i[mri windows], require: "debug/prelude"
  gem "brakeman", require: false
  gem "dotenv-rails", "~> 3.1" # Loads .env in dev/test
  gem "rspec-rails", "~> 7.1"
  gem "factory_bot_rails", "~> 6.4"
  gem "faker", "~> 3.5"
  gem "rubocop", require: false
  gem "rubocop-rails", require: false
  gem "rubocop-rspec", require: false
  gem "rubocop-factory_bot", require: false
end

group :test do
  gem "shoulda-matchers", "~> 6.4"
  gem "simplecov", require: false
end

group :development do
  gem "web-console"
end
