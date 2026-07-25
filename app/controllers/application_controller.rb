# frozen_string_literal: true

class ApplicationController < ActionController::Base
  # Only allow modern browsers for the SPA UX.
  # Search crawlers are already exempt (AllowBrowser skips bots).
  allow_browser versions: :modern
end
