# frozen_string_literal: true

module Api
  module V1
    # Public booking endpoints: create a booking (no login required) and look
    # one up by number + phone for the success/tracking screen.
    class BookingsController < BaseController
      def create
        result = Bookings::CreateBooking.call(
          params: create_params.except(:photos),
          photos: Array(create_params[:photos])
        )

        if result.success?
          render_success(BookingBlueprint.render_as_hash(result.value, view: :public), status: :created)
        else
          render_service_failure(result)
        end
      end

      # Requires the customer's phone number so booking references alone
      # cannot be enumerated.
      def show
        booking = Booking.with_details.find_by!(number: params[:number].to_s.upcase)
        phone = params[:phone].to_s.gsub(/\D/, "").last(10)
        raise ActiveRecord::RecordNotFound unless phone.present? && booking.customer.phone == phone

        render_success(BookingBlueprint.render_as_hash(booking, view: :public))
      end

      private

      def create_params
        params.permit(
          :city_slug,
          customer: %i[full_name phone whatsapp_number email],
          booking: %i[service_slug booking_type preferred_date preferred_time_slot description],
          address: %i[full_address landmark apartment_floor formatted_address latitude longitude],
          photos: []
        )
      end
    end
  end
end
