# frozen_string_literal: true

class CustomerBlueprint < Blueprinter::Base
  identifier :id

  fields :full_name, :phone, :whatsapp_number, :email, :created_at

  view :admin do
    field :notes
    field :bookings_count do |customer, options|
      # Preloaded by the controller via counts hash to avoid N+1.
      options[:bookings_counts]&.fetch(customer.id, 0) || customer.bookings.size
    end
  end
end
