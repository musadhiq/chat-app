const MessageBubble = ({ message, isOwn }) => {

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}>
      <div className={`max-w-xs lg:max-w-md xl:max-w-lg relative`}>
        <div
          className={`rounded-2xl px-4 py-2 shadow-lg ${
            isOwn
              ? 'bg-blue-600 text-white rounded-br-sm'
              : 'bg-gray-700 text-white rounded-bl-sm'
          }`}
        >
          <p className="text-sm wrap-break-words whitespace-pre-wrap">{message.content}</p>
        </div>
        
      </div>
    </div>
  );
};

export default MessageBubble;
