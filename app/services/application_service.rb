# frozen_string_literal: true

# Base class for all service objects. Usage:
#
#   result = Bookings::CreateBooking.call(params: ...)
#   result.success? ? result.value : result.error
#
# Services return a Result — they never raise for expected business failures.
class ApplicationService
  # Immutable outcome wrapper. `code` is a machine-readable error identifier
  # the API layer maps to HTTP status codes.
  class Result
    attr_reader :value, :error, :code

    def initialize(success:, value: nil, error: nil, code: nil)
      @success = success
      @value = value
      @error = error
      @code = code
      freeze
    end

    def success? = @success
    def failure? = !@success
  end

  def self.call(...)
    new(...).call
  end

  private

  def success(value = nil)
    Result.new(success: true, value: value)
  end

  def failure(error, code: :unprocessable)
    Result.new(success: false, error: error, code: code)
  end
end
