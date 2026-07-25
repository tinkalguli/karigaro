# frozen_string_literal: true

module Api
  module V1
    module Admin
      # Booking management: list/search/filter, inspect, annotate, assign a
      # technician and drive the status lifecycle.
      class BookingsController < BaseController
        before_action :set_booking, except: :index

        def index
          scope = BookingsQuery.new(filters: filter_params).call
          bookings, meta = paginate(scope)
          render_success(BookingBlueprint.render_as_hash(bookings, view: :admin), meta: meta)
        end

        def show
          render_success(BookingBlueprint.render_as_hash(@booking, view: :admin))
        end

        def update
          @booking.update!(params.require(:booking).permit(:admin_notes))
          render_success(BookingBlueprint.render_as_hash(@booking, view: :admin))
        end

        def assign_technician
          result = Bookings::AssignTechnician.call(booking: @booking, technician_id: params.require(:technician_id))
          respond_with_result(result)
        end

        def update_status
          result = Bookings::UpdateStatus.call(booking: @booking, status: params.require(:status),
                                               reason: params[:reason])
          respond_with_result(result)
        end

        private

        def set_booking
          @booking = Booking.with_details.find(params[:id])
        end

        def respond_with_result(result)
          if result.success?
            render_success(BookingBlueprint.render_as_hash(result.value.reload, view: :admin))
          else
            render_service_failure(result)
          end
        end

        def filter_params
          params.permit(:search, :status, :booking_type, :service_id, :technician_id, :city_id,
                        :date_from, :date_to, :sort, :direction).to_h.symbolize_keys
        end
      end
    end
  end
end
