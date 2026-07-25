# frozen_string_literal: true

# Per-request attributes (set in Api::V1::BaseController) so audit logging
# can attribute actions without threading user/ip through every call.
class Current < ActiveSupport::CurrentAttributes
  attribute :user, :ip_address
end
