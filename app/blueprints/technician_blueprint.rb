# frozen_string_literal: true

class TechnicianBlueprint < Blueprinter::Base
  identifier :id

  fields :full_name, :status, :skills, :active

  view :admin do
    fields :phone, :email, :notes, :location_updated_at, :created_at

    field :current_location do |technician|
      if technician.current_latitude && technician.current_longitude
        { latitude: technician.current_latitude.to_f, longitude: technician.current_longitude.to_f }
      end
    end

    field :service_ids do |technician|
      technician.technician_services.map(&:service_id)
    end

    association :city, blueprint: CityBlueprint
  end
end
