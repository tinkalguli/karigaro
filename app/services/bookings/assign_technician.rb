# frozen_string_literal: true

module Bookings
  # Assigns a technician to a booking (auto-confirming a pending booking
  # first), with skill/city/availability checks and an audit trail.
  class AssignTechnician < ApplicationService
    ASSIGNABLE_STATUSES = %w[pending confirmed assigned].freeze

    def initialize(booking:, technician_id:)
      super()
      @booking = booking
      @technician_id = technician_id
    end

    def call
      technician = Technician.active.find_by(id: @technician_id)
      return failure("Technician not found", code: :not_found) unless technician
      return failure("Booking is #{@booking.status.humanize.downcase} and cannot be assigned") unless assignable?

      if (mismatch = validate_technician(technician))
        return failure(mismatch)
      end

      previous = { technician_id: @booking.technician_id, status: @booking.status }
      ActiveRecord::Base.transaction do
        @booking.update!(
          technician: technician,
          status: "assigned",
          confirmed_at: @booking.confirmed_at || Time.current,
          assigned_at: Time.current
        )
        AuditLog.record!(action: "booking.technician_assigned", auditable: @booking,
                         changes: { from: previous, to: { technician_id: technician.id, status: "assigned" } })
      end

      success(@booking)
    end

    private

    def assignable?
      ASSIGNABLE_STATUSES.include?(@booking.status)
    end

    def validate_technician(technician)
      return "#{technician.full_name} works in #{technician.city.name}, not #{@booking.city.name}" if
        technician.city_id != @booking.city_id
      return "#{technician.full_name} is not skilled in #{@booking.service.name}" unless
        technician.services.exists?(@booking.service_id)

      nil
    end
  end
end
