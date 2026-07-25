# frozen_string_literal: true

module Bookings
  # Moves a booking through its lifecycle with transition validation,
  # timestamping, technician availability side-effects and audit logging.
  class UpdateStatus < ApplicationService
    TIMESTAMP_COLUMNS = {
      "confirmed" => :confirmed_at,
      "assigned" => :assigned_at,
      "work_started" => :started_at,
      "completed" => :completed_at,
      "cancelled" => :cancelled_at
    }.freeze

    def initialize(booking:, status:, reason: nil)
      super()
      @booking = booking
      @status = status.to_s
      @reason = reason
    end

    def call
      return failure("Unknown status '#{@status}'") unless Booking::STATUSES.include?(@status)
      unless @booking.can_transition_to?(@status)
        return failure("Cannot move booking from #{@booking.status.humanize.downcase} to #{@status.humanize.downcase}")
      end

      previous_status = @booking.status
      ActiveRecord::Base.transaction do
        @booking.update!(update_attributes)
        sync_technician_status
        AuditLog.record!(action: "booking.status_changed", auditable: @booking,
                         changes: { from: previous_status, to: @status, reason: @reason }.compact)
      end

      success(@booking)
    end

    private

    def update_attributes
      attributes = { status: @status }
      attributes[TIMESTAMP_COLUMNS[@status]] = Time.current if TIMESTAMP_COLUMNS[@status]
      attributes[:cancellation_reason] = @reason if @status == "cancelled" && @reason.present?
      attributes
    end

    # Keep the technician's status roughly in sync with their active job.
    def sync_technician_status
      technician = @booking.technician
      return unless technician

      case @status
      when "technician_on_way", "work_started"
        technician.update!(status: "busy")
      when "completed", "cancelled"
        technician.update!(status: "available") if technician.busy?
      end
    end
  end
end
