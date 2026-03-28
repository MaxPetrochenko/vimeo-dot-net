using JetBrains.Annotations;
using Newtonsoft.Json;
using System.Text.RegularExpressions;

namespace VimeoDotNet.Models
{
    public class Group
    {
        /// <summary>
        /// URI
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "uri")]
        public string Uri { get; set; }

        /// <summary>
        /// Name
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "name")]
        public string Name { get; set; }

        /// <summary>
        /// Description
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "description")]
        public string Description { get; set; }

        /// <summary>
        /// Link
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "link")]
        public string Link { get; set; }

        /// <summary>
        /// CreatedTime
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "created_time")]
        public string CreatedTime { get; set; }

        /// <summary>
        /// ModifiedTime
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "modified_time")]
        public string ModifiedTime { get; set; }

        /// <summary>
        /// Pictures
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "pictures")]
        public Pictures Pictures { get; set; }

        /// <summary>
        /// Privacy
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "privacy")]
        public Privacy Privacy { get; set; }

        /// <summary>
        /// Header
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "header")]
        public Picture Header { get; set; }

        /// <summary>
        /// Metadata
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "metadata")]
        public GroupMetadata Metadata { get; set; }

        /// <summary>
        /// User
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "user")]
        public User User { get; set; }

        /// <summary>
        /// ResourceKey
        /// </summary>
        [PublicAPI]
        [JsonProperty(PropertyName = "resource_key")]
        public string ResourceKey { get; set; }

        /// <summary>
        /// Return group id if exists
        /// </summary>
        /// <returns>AlbumId or null</returns>
        [PublicAPI]
        public long? GetGroupId()
        {
            if(string.IsNullOrEmpty(Uri))
            {
                return null;
            }

            var match = RegexGroupUri.Match(Uri);
            if(match.Success)
            {
                return long.Parse(match.Groups["groupId"].Value);
            }

            return null;
        }

        private static readonly Regex RegexGroupUri = new Regex(@"/groups/(?<groupId>\d+)/?$");
    }
}
