# frozen_string_literal: true

module Api
  module V1
    # Public: everything the booking form needs to render its schedule step —
    # tatkal fee, arrival window, and available dates/slots. All values come
    # from the settings table.
    class BookingOptionsController < BaseController
      def show
        policy = Bookings::SchedulePolicy.new
        render_success(
          policy.as_json.merge(
            support_phone: Setting.fetch("support_phone"),
            support_email: Setting.fetch("support_email")
          )
        )
      end
    end
  end
end
