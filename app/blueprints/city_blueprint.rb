# frozen_string_literal: true

class CityBlueprint < Blueprinter::Base
  identifier :id

  fields :name, :slug, :state, :country, :active

  field :center do |city|
    { latitude: city.center_latitude&.to_f, longitude: city.center_longitude&.to_f }
  end

  field :service_radius_km
end
