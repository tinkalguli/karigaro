# frozen_string_literal: true

module Notifications
  # Fans out "booking created" notifications in the background (Sidekiq-ready
  # via Active Job) so booking creation stays fast.
  class BookingCreatedJob < ApplicationJob
    queue_as :notifications

    def perform(booking_id)
      booking = Booking.find_by(id: booking_id)
      return unless booking

      Dispatcher.call(event: :booking_created, booking: booking)
    end
  end
end
