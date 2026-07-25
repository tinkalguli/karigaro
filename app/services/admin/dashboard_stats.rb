# frozen_string_literal: true

module Admin
  # Aggregates the numbers shown on the admin dashboard. All queries are
  # count/sum aggregates — no row hydration.
  class DashboardStats < ApplicationService
    TREND_DAYS = 14

    def initialize(today: Date.current)
      super()
      @today = today
    end

    def call
      success(
        counters: counters,
        status_breakdown: Booking.group(:status).count,
        bookings_trend: bookings_trend,
        upcoming_jobs: upcoming_jobs,
        recent_bookings: Booking.with_details.recent_first.limit(6)
      )
    end

    private

    def counters
      {
        today_bookings: Booking.created_on(@today).count,
        tatkal_pending: Booking.where(booking_type: "tatkal").where.not(status: Booking::TERMINAL_STATUSES).count,
        pending_bookings: Booking.where(status: "pending").count,
        active_jobs: Booking.active.count,
        completed_jobs: Booking.where(status: "completed").count,
        revenue_month: Payment.paid.where(paid_at: @today.beginning_of_month..).sum(:amount).to_f,
        revenue_total: Payment.paid.sum(:amount).to_f,
        customers_total: Customer.count
      }
    end

    def bookings_trend
      from = @today - (TREND_DAYS - 1)
      counts = Booking.where(created_at: from.beginning_of_day..)
                      .group("DATE(created_at)").count
                      .transform_keys(&:to_date)
      (from..@today).map { |date| { date: date.iso8601, count: counts.fetch(date, 0) } }
    end

    def upcoming_jobs
      Booking.with_details
             .where(status: %w[confirmed assigned technician_on_way])
             .where(preferred_date: @today..)
             .order(:preferred_date, :created_at)
             .limit(8)
    end
  end
end
