# frozen_string_literal: true

module Api
  module V1
    # Common behaviour for every API controller: JSON envelopes, error
    # handling, pagination and JWT authentication.
    #
    # Response contract:
    #   success: { "data": ..., "meta": { ... } }
    #   failure: { "error": { "message": "...", "details": { ... } } }
    class BaseController < ActionController::API
      include Pagy::Backend

      DEFAULT_PER_PAGE = 20
      MAX_PER_PAGE = 100

      before_action :set_request_context

      rescue_from ActiveRecord::RecordNotFound do
        render_error("Resource not found", status: :not_found)
      end

      rescue_from ActionController::ParameterMissing do |exception|
        render_error("Missing required parameter: #{exception.param}", status: :bad_request)
      end

      rescue_from ActiveRecord::RecordInvalid do |exception|
        render_error(
          exception.record.errors.full_messages.to_sentence,
          status: :unprocessable_entity,
          details: exception.record.errors.to_hash
        )
      end

      SERVICE_ERROR_STATUSES = {
        unauthorized: :unauthorized,
        forbidden: :forbidden,
        not_found: :not_found,
        unprocessable: :unprocessable_entity
      }.freeze

      private

      attr_reader :current_user

      # --- rendering -----------------------------------------------------

      def render_success(data, status: :ok, meta: nil)
        payload = { data: data }
        payload[:meta] = meta if meta.present?
        render json: payload, status: status
      end

      def render_error(message, status:, details: nil)
        payload = { error: { message: message } }
        payload[:error][:details] = details if details.present?
        render json: payload, status: status
      end

      def render_service_failure(result)
        render_error(result.error, status: SERVICE_ERROR_STATUSES.fetch(result.code, :unprocessable_entity))
      end

      # --- pagination ----------------------------------------------------

      # Returns [records, meta] for a collection endpoint.
      def paginate(scope)
        per_page = params.fetch(:per_page, DEFAULT_PER_PAGE).to_i.clamp(1, MAX_PER_PAGE)
        pagy_object, records = pagy(scope, limit: per_page)
        [records, { page: pagy_object.page, pages: pagy_object.pages, count: pagy_object.count, per_page: per_page }]
      end

      # --- authentication ------------------------------------------------

      def authenticate_admin!
        user = user_from_token
        return render_error("Authentication required", status: :unauthorized) unless user
        return render_error("Admin access required", status: :forbidden) unless user.admin?

        @current_user = user
        Current.user = user
      end

      def user_from_token
        header = request.headers["Authorization"].to_s
        token = header.delete_prefix("Bearer ").presence
        payload = token && Auth::JsonWebToken.decode(token)
        payload && User.active.find_by(id: payload[:user_id])
      end

      def set_request_context
        Current.ip_address = request.remote_ip
      end
    end
  end
end
