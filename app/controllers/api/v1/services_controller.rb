# frozen_string_literal: true

module Api
  module V1
    # Public: the service catalog, scoped to a city (defaults to the first
    # active city — Guwahati at launch).
    class ServicesController < BaseController
      def index
        city = find_city
        return render_error("Unknown city", status: :not_found) unless city

        services = Service.active.available_in(city).ordered
        render_success(ServiceBlueprint.render_as_hash(services), meta: { city: CityBlueprint.render_as_hash(city) })
      end

      private

      def find_city
        slug = params[:city].presence || City.active.order(:id).pick(:slug)
        City.active.find_by(slug: slug)
      end
    end
  end
end
