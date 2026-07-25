# frozen_string_literal: true

module Api
  module V1
    module Admin
      # All admin endpoints require a valid staff JWT.
      class BaseController < Api::V1::BaseController
        before_action :authenticate_admin!
      end
    end
  end
end
