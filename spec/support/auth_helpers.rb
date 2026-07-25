# frozen_string_literal: true

module AuthHelpers
  def auth_headers_for(user)
    token = Auth::JsonWebToken.encode({ user_id: user.id, role: user.role })
    { "Authorization" => "Bearer #{token}" }
  end

  def json
    JSON.parse(response.body)
  end
end
