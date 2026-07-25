# frozen_string_literal: true

module Notifications
  module Channels
    # Interface for a notification channel. Concrete channels (SMS, WhatsApp,
    # email, push) override `.deliver`. Stubs log until providers are wired.
    class Base
      def self.deliver(event:, booking:)
        Rails.logger.info(
          "[notifications] #{name.demodulize} stub — event=#{event} booking=#{booking.number} " \
          "customer=#{booking.customer.phone}"
        )
      end
    end
  end
end
