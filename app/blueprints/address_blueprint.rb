# frozen_string_literal: true

class AddressBlueprint < Blueprinter::Base
  fields :full_address, :landmark, :apartment_floor, :formatted_address

  field :latitude do |address|
    address.latitude&.to_f
  end

  field :longitude do |address|
    address.longitude&.to_f
  end

  field :google_maps_url, &:google_maps_url
end
