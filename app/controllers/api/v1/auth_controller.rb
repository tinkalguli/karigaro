# frozen_string_literal: true

module Api
  module V1
    # Admin authentication: exchange credentials for a JWT, and introspect
    # the current session.
    class AuthController < BaseController
      before_action :authenticate_admin!, only: :me

      def login
        result = Auth::AuthenticateUser.call(
          email: params.require(:email),
          password: params.require(:password)
        )

        if result.success?
          render_success(
            {
              user: UserBlueprint.render_as_hash(result.value[:user]),
              token: result.value[:token]
            }
          )
        else
          render_service_failure(result)
        end
      end

      def me
        render_success(UserBlueprint.render_as_hash(current_user))
      end
    end
  end
end
