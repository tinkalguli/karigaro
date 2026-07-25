# frozen_string_literal: true

class BookingBlueprint < Blueprinter::Base
  identifier :number

  fields :booking_type, :status, :preferred_date, :preferred_time_slot, :created_at

  field :tatkal_fee_amount do |booking|
    booking.tatkal_fee_amount.to_f
  end

  association :service, blueprint: ServiceBlueprint

  # What the customer sees on the success / tracking screen.
  view :public do
    field :customer_name do |booking|
      booking.customer.full_name
    end
    association :address, blueprint: AddressBlueprint
  end

  # Full detail for the admin panel.
  view :admin do
    fields :id, :description, :admin_notes, :cancellation_reason,
           :confirmed_at, :assigned_at, :started_at, :completed_at, :cancelled_at, :updated_at

    association :customer, blueprint: CustomerBlueprint
    association :technician, blueprint: TechnicianBlueprint
    association :address, blueprint: AddressBlueprint
    association :city, blueprint: CityBlueprint
    association :payments, blueprint: PaymentBlueprint

    field :photos do |booking|
      booking.photos.filter_map do |photo|
        next unless photo.image.attached?

        {
          id: photo.id,
          caption: photo.caption,
          url: Rails.application.routes.url_helpers.rails_blob_path(photo.image, only_path: true)
        }
      end
    end
  end
end
