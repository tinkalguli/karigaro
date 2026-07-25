# frozen_string_literal: true

module Api
  module V1
    module Admin
      # Aggregated reporting for the admin panel. Defaults to the last 30
      # days; accepts date_from/date_to (ISO 8601).
      class ReportsController < BaseController
        def show
          bookings = Booking.where(created_at: range)
          render_success(
            {
              range: { from: range.begin.to_date, to: range.end.to_date },
              totals: {
                bookings: bookings.count,
                completed: bookings.where(status: "completed").count,
                cancelled: bookings.where(status: "cancelled").count,
                revenue: Payment.paid.where(paid_at: range).sum(:amount).to_f
              },
              by_type: bookings.group(:booking_type).count,
              by_status: bookings.group(:status).count,
              by_service: bookings.joins(:service).group("services.name").count,
              revenue_by_day: revenue_by_day
            }
          )
        end

        private

        def range
          @range ||= begin
            to = parse_date(params[:date_to]) || Date.current
            from = parse_date(params[:date_from]) || (to - 29)
            from.beginning_of_day..to.end_of_day
          end
        end

        def revenue_by_day
          sums = Payment.paid.where(paid_at: range).group("DATE(paid_at)").sum(:amount)
          sums.transform_keys(&:to_date).sort.map { |date, amount| { date: date.iso8601, amount: amount.to_f } }
        end

        def parse_date(value)
          value.presence && Date.iso8601(value.to_s)
        rescue Date::Error
          nil
        end
      end
    end
  end
end
