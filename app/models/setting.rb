# frozen_string_literal: true

# Runtime configuration store. Business rules (tatkal fee, booking cutoff,
# time slots, ...) live here so they can be changed from the admin panel —
# never hardcoded. Reads are cached briefly to avoid a query per request.
class Setting < ApplicationRecord
  VALUE_TYPES = %w[string integer decimal boolean json].freeze
  CACHE_TTL = 1.minute

  # Canonical keys with defaults; also used to seed the table.
  DEFAULTS = {
    "tatkal_fee_inr" => { value: 150, value_type: "integer",
                          description: "Upfront priority fee (INR) charged for Tatkal bookings." },
    "tatkal_arrival_window" => { value: "1-3 hours", value_type: "string",
                                 description: "Expected technician arrival window for Tatkal bookings." },
    "normal_booking_cutoff_hour" => { value: 18, value_type: "integer",
                                      description: "Hour of day (24h, IST) after which same-day slots close." },
    "booking_time_slots" => { value: ["08:00 - 10:00", "10:00 - 12:00", "12:00 - 14:00",
                                      "14:00 - 16:00", "16:00 - 18:00", "18:00 - 20:00"],
                              value_type: "json",
                              description: "Selectable time slots for normal bookings." },
    "support_phone" => { value: "9395642144", value_type: "string",
                         description: "Customer support phone number shown on the website." },
    "support_email" => { value: "support@karigaro.com", value_type: "string",
                         description: "Customer support email shown on the website." }
  }.freeze

  validates :key, presence: true, uniqueness: true
  validates :value_type, inclusion: { in: VALUE_TYPES }

  after_commit :flush_cache

  class << self
    # Setting.fetch("tatkal_fee_inr") => 150 (typed, cached, falls back to DEFAULTS)
    def fetch(key, default = nil)
      key = key.to_s
      cached = Rails.cache.fetch(cache_key(key), expires_in: CACHE_TTL) do
        find_by(key: key)&.typed_value || :__missing__
      end
      return cached unless cached == :__missing__

      default.nil? ? DEFAULTS.dig(key, :value) : default
    end

    def seed_defaults!
      DEFAULTS.each do |key, config|
        find_or_create_by!(key: key) do |setting|
          setting.value = config[:value]
          setting.value_type = config[:value_type]
          setting.description = config[:description]
        end
      end
    end

    def cache_key(key)
      "settings/#{key}"
    end
  end

  def typed_value
    case value_type
    when "integer" then value.to_i
    when "decimal" then BigDecimal(value.to_s)
    when "boolean" then ActiveModel::Type::Boolean.new.cast(value)
    else value
    end
  end

  private

  def flush_cache
    Rails.cache.delete(self.class.cache_key(key))
  end
end
