# frozen_string_literal: true

module Api
  module V1
    module Admin
      class DashboardController < BaseController
        def show
          stats = ::Admin::DashboardStats.call.value
          render_success(
            {
              counters: stats[:counters],
              status_breakdown: stats[:status_breakdown],
              bookings_trend: stats[:bookings_trend],
              upcoming_jobs: BookingBlueprint.render_as_hash(stats[:upcoming_jobs], view: :admin),
              recent_bookings: BookingBlueprint.render_as_hash(stats[:recent_bookings], view: :admin)
            }
          )
        end
      end
    end
  end
end
