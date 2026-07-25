# frozen_string_literal: true

# Serves the React single-page application shell.
# All client-side routes (landing page, booking flow, admin panel) render the
# same HTML entrypoint; React Router takes over navigation in the browser.
class SpaController < ApplicationController
  def index
    render html: "", layout: "application"
  end
end
