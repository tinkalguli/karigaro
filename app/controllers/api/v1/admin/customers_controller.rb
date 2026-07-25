# frozen_string_literal: true

module Api
  module V1
    module Admin
      class CustomersController < BaseController
        def index
          scope = Customer.order(created_at: :desc)
          scope = search(scope)
          customers, meta = paginate(scope)
          counts = Booking.where(customer_id: customers.map(&:id)).group(:customer_id).count
          render_success(
            CustomerBlueprint.render_as_hash(customers, view: :admin, bookings_counts: counts),
            meta: meta
          )
        end

        def show
          customer = Customer.find(params[:id])
          bookings = customer.bookings.with_details.recent_first.limit(20)
          render_success(
            {
              customer: CustomerBlueprint.render_as_hash(customer, view: :admin),
              bookings: BookingBlueprint.render_as_hash(bookings, view: :admin)
            }
          )
        end

        def update
          customer = Customer.find(params[:id])
          customer.update!(params.require(:customer).permit(:full_name, :whatsapp_number, :email, :notes))
          render_success(CustomerBlueprint.render_as_hash(customer, view: :admin))
        end

        private

        def search(scope)
          term = params[:search].to_s.strip
          return scope if term.blank?

          pattern = "%#{ActiveRecord::Base.sanitize_sql_like(term)}%"
          scope.where("full_name ILIKE :q OR phone ILIKE :q OR email ILIKE :q", q: pattern)
        end
      end
    end
  end
end
