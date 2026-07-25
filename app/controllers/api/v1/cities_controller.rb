# frozen_string_literal: true

module Api
  module V1
    # Public: cities the platform currently serves.
    class CitiesController < BaseController
      def index
        cities = City.active.order(:name)
        render_success(CityBlueprint.render_as_hash(cities))
      end
    end
  end
end
