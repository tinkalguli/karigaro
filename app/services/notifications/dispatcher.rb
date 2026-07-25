# frozen_string_literal: true

module Notifications
  # Central notification fan-out. Channels are pluggable: implementing a new
  # one (SMS via MSG91, WhatsApp Business API, email, push) only requires a
  # class with `.deliver(event:, booking:)` registered below — no changes to
  # calling code.
  class Dispatcher < ApplicationService
    CHANNELS = [
      Channels::Sms,
      Channels::Whatsapp,
      Channels::Email,
      Channels::Push
    ].freeze

    EVENTS = %i[booking_created booking_confirmed technician_assigned booking_completed].freeze

    def initialize(event:, booking:)
      super()
      @event = event.to_sym
      @booking = booking
    end

    def call
      return failure("Unknown notification event: #{@event}") unless EVENTS.include?(@event)

      CHANNELS.each do |channel|
        channel.deliver(event: @event, booking: @booking)
      rescue StandardError => e
        # One failing channel must never block the others.
        Rails.logger.error("[notifications] #{channel.name} failed for booking=#{@booking.number}: #{e.message}")
      end
      success
    end
  end
end
