# frozen_string_literal: true

module Bookings
  # Creates a booking end-to-end inside one transaction:
  # upserts the customer (by phone), validates schedule rules, snapshots the
  # tatkal fee, creates the address and optional photos, and records the
  # pending tatkal payment. Notification fan-out hooks in at the end.
  class CreateBooking < ApplicationService
    # @param params [Hash] permitted params: { customer: {...}, booking: {...}, address: {...} }
    # @param photos [Array<ActionDispatch::Http::UploadedFile>] optional images
    def initialize(params:, photos: [], schedule_policy: SchedulePolicy.new)
      super()
      @params = params
      @photos = Array(photos)
      @policy = schedule_policy
    end

    def call
      city = find_city
      return failure("We are not serving this area yet", code: :unprocessable) unless city

      service = find_service(city)
      return failure("This service is not available in #{city.name}", code: :unprocessable) unless service

      if (schedule_error = validate_schedule)
        return failure(schedule_error, code: :unprocessable)
      end

      booking = nil
      ActiveRecord::Base.transaction do
        customer = Customer.find_or_update_by_phone!(customer_params.to_h.symbolize_keys)
        booking = build_booking(customer, service, city)
        booking.save!
        create_address!(booking, city)
        attach_photos!(booking)
        create_tatkal_payment!(booking)
      end

      enqueue_notifications(booking)
      success(booking)
    rescue ActiveRecord::RecordInvalid => e
      failure(e.record.errors.full_messages.to_sentence, code: :unprocessable)
    end

    private

    def customer_params = @params.fetch(:customer)
    def booking_params  = @params.fetch(:booking)
    def address_params  = @params.fetch(:address)

    def find_city
      slug = @params[:city_slug].presence || City.active.order(:id).pick(:slug)
      City.active.find_by(slug: slug)
    end

    def find_service(city)
      Service.active.available_in(city).find_by(slug: booking_params[:service_slug])
    end

    def validate_schedule
      @policy.validate(
        booking_type: booking_params[:booking_type],
        preferred_date: parse_date(booking_params[:preferred_date]),
        preferred_time_slot: booking_params[:preferred_time_slot]
      )
    end

    def build_booking(customer, service, city)
      tatkal = booking_params[:booking_type] == "tatkal"
      Booking.new(
        customer: customer,
        service: service,
        city: city,
        booking_type: booking_params[:booking_type],
        description: booking_params[:description],
        preferred_date: tatkal ? Time.current.to_date : parse_date(booking_params[:preferred_date]),
        preferred_time_slot: tatkal ? "ASAP (#{@policy.tatkal_arrival_window})" : booking_params[:preferred_time_slot],
        tatkal_fee_amount: tatkal ? @policy.tatkal_fee : 0
      )
    end

    def create_address!(booking, city)
      booking.create_address!(address_params.to_h.symbolize_keys.merge(city: city))
    end

    def attach_photos!(booking)
      @photos.first(5).each do |file|
        photo = booking.photos.new
        photo.image.attach(file)
        photo.save!
      end
    end

    def create_tatkal_payment!(booking)
      return unless booking.tatkal? && booking.tatkal_fee_amount.positive?

      booking.payments.create!(amount: booking.tatkal_fee_amount, currency: "INR", status: "pending")
    end

    # Future: SMS / WhatsApp / email confirmations plug in here.
    def enqueue_notifications(booking)
      Notifications::BookingCreatedJob.perform_later(booking.id)
    end

    def parse_date(value)
      value.presence && Date.iso8601(value.to_s)
    rescue Date::Error
      nil
    end
  end
end
