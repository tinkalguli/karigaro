# frozen_string_literal: true

module Bookings
  # Encapsulates all scheduling rules. Every number here comes from the
  # settings table — nothing is hardcoded:
  #
  #   * Normal bookings: same-day slots are allowed before the configurable
  #     cutoff hour (default 18:00 IST); after that, next-day only. Slots
  #     that have already started today are filtered out.
  #   * Tatkal: no slot selection — technician arrives within the configured
  #     window (default 1-3 hours) and the configurable fee applies.
  #   * Contract: no schedule at all; the team contacts the customer.
  class SchedulePolicy
    def initialize(now: Time.current)
      @now = now
    end

    def cutoff_hour
      Setting.fetch("normal_booking_cutoff_hour").to_i
    end

    def tatkal_fee
      Setting.fetch("tatkal_fee_inr").to_d
    end

    def tatkal_arrival_window
      Setting.fetch("tatkal_arrival_window").to_s
    end

    def all_time_slots
      Array(Setting.fetch("booking_time_slots")).map(&:to_s)
    end

    # Dates a normal booking may target: [today, tomorrow] before cutoff,
    # [tomorrow] after — provided today still has bookable slots.
    def available_dates
      today = @now.to_date
      before_cutoff = @now.hour < cutoff_hour
      dates = before_cutoff ? [today, today + 1] : [today + 1]
      dates.select { |date| slots_for(date).any? }
    end

    # Slots for a given date; past slots are excluded for today.
    def slots_for(date)
      return all_time_slots unless date == @now.to_date

      all_time_slots.select { |slot| slot_start_hour(slot) > @now.hour }
    end

    def valid_slot?(date, slot)
      slots_for(date).include?(slot)
    end

    def validate(booking_type:, preferred_date: nil, preferred_time_slot: nil)
      return nil unless booking_type == "normal"

      unless preferred_date && available_dates.include?(preferred_date)
        allowed = available_dates.map(&:to_s).join(" or ")
        return "Preferred date must be #{allowed.presence || 'an available date'}"
      end
      return "Selected time slot is not available for #{preferred_date}" unless valid_slot?(preferred_date,
                                                                                            preferred_time_slot)

      nil
    end

    # Serializable snapshot consumed by the booking form.
    def as_json(*)
      {
        tatkal_fee: tatkal_fee.to_f,
        tatkal_arrival_window: tatkal_arrival_window,
        cutoff_hour: cutoff_hour,
        available_dates: available_dates.map { |date| date_option(date) }
      }
    end

    private

    def date_option(date)
      label = if date == @now.to_date
                "Today"
              elsif date == @now.to_date + 1
                "Tomorrow"
              else
                date.strftime("%a, %d %b")
              end
      { date: date.iso8601, label: label, slots: slots_for(date) }
    end

    def slot_start_hour(slot)
      slot.split("-").first.strip.split(":").first.to_i
    end
  end
end
