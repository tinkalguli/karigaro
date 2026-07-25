# frozen_string_literal: true

module Auth
  # Thin wrapper around the jwt gem. Tokens are signed with a dedicated
  # secret (JWT_SECRET_KEY) falling back to secret_key_base, and always
  # carry an expiry.
  class JsonWebToken
    ALGORITHM = "HS256"
    DEFAULT_TTL = 24.hours

    class << self
      def encode(payload, expires_in: DEFAULT_TTL)
        JWT.encode(payload.merge(exp: expires_in.from_now.to_i), secret, ALGORITHM)
      end

      # Returns the decoded payload or nil for invalid/expired tokens.
      def decode(token)
        body, = JWT.decode(token, secret, true, algorithm: ALGORITHM)
        ActiveSupport::HashWithIndifferentAccess.new(body)
      rescue JWT::DecodeError
        nil
      end

      private

      def secret
        ENV["JWT_SECRET_KEY"].presence || Rails.application.secret_key_base
      end
    end
  end
end
