# frozen_string_literal: true

module Auth
  # Verifies admin credentials and issues a JWT.
  class AuthenticateUser < ApplicationService
    def initialize(email:, password:)
      super()
      @email = email.to_s.strip.downcase
      @password = password.to_s
    end

    def call
      user = User.active.find_by(email: @email)

      unless user&.authenticate(@password)
        return failure("Invalid email or password", code: :unauthorized)
      end
      return failure("This account does not have admin access", code: :forbidden) unless user.admin?

      user.track_login!
      token = JsonWebToken.encode({ user_id: user.id, role: user.role })
      success(user: user, token: token)
    end
  end
end
