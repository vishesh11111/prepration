import { AR_OPTIONS, type Pack } from "../types";

export const QB_CN: Pack = {
  questions: [
    // models & devices
    ["cn-models", "Arrange the OSI layers from bottom to top:\n1. Transport  2. Data link  3. Session  4. Network", ["2, 4, 1, 3", "4, 2, 1, 3", "2, 1, 4, 3", "2, 4, 3, 1"], 0, "Physical → Data link → Network → Transport → Session → Presentation → Application.", "order"],
    ["cn-models", "Match the device with its OSI layer:\n(a) Hub (b) Switch (c) Router (d) Gateway\n(i) Network (ii) Data link (iii) Physical (iv) Up to application", ["a-iii, b-ii, c-i, d-iv", "a-ii, b-iii, c-i, d-iv", "a-iii, b-i, c-ii, d-iv", "a-i, b-ii, c-iii, d-iv"], 0, "Hub L1, switch L2, router L3, gateway can work up to L7.", "match"],
    ["cn-models", "A full-mesh network of 8 nodes needs how many links?", ["16", "28", "56", "64"], 1, "n(n − 1)/2 = 8 × 7 / 2 = 28.", "num"],
    ["cn-models", "A 16-port switch connected to a router port creates how many collision domains on the switch side?", ["1", "2", "16", "32"], 2, "Each switch port is its own collision domain.", "num"],
    ["cn-models", `Assertion (A): A router separates broadcast domains.\nReason (R): A router does not forward Layer-2 broadcast frames to other interfaces.`, AR_OPTIONS, 0, "Because broadcasts stop at the router, each interface is a separate broadcast domain — R explains A.", "ar"],
    ["cn-models", "Consider the statements:\nI. TCP/IP's Application layer covers the OSI Session, Presentation and Application layers.\nII. The PDU at the transport layer (TCP) is called a frame.\nIII. Encryption is a Presentation-layer function in OSI.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "The transport PDU is a segment; a frame belongs to the data link layer.", "stmt"],
    ["cn-models", "Which transmission mode is used by a walkie-talkie?", ["Simplex", "Half-duplex", "Full-duplex", "Multiplex"], 1, "Both directions, one at a time — half-duplex."],
    ["cn-models", "Which topology fails completely if its central device fails?", ["Mesh", "Ring", "Star", "Tree with redundant root"], 2, "All nodes in a star connect through the central hub/switch."],
    ["cn-models", "Which guided medium is immune to electromagnetic interference?", ["Twisted pair", "Coaxial cable", "Optical fibre", "Microwave"], 2, "Fibre carries light, so electrical noise does not affect it."],
    ["cn-models", "The layer responsible for process-to-process delivery is the:", ["Network layer", "Transport layer", "Data link layer", "Session layer"], 1, "Ports identify processes at the transport layer; the network layer does host-to-host delivery."],

    // IP addressing
    ["cn-ip", "What is the broadcast address of 172.16.45.200/20?", ["172.16.47.255", "172.16.45.255", "172.16.63.255", "172.16.32.255"], 0, "/20 → third-octet block 16; 45 lies in 32–47 → network 172.16.32.0, broadcast 172.16.47.255.", "num"],
    ["cn-ip", "How many usable host addresses are in a /28 subnet?", ["14", "16", "30", "62"], 0, "2⁴ − 2 = 14.", "num"],
    ["cn-ip", "A company needs 6 subnets from 192.168.10.0/24. The new prefix length and hosts per subnet are:", ["/27 and 30", "/26 and 62", "/29 and 6", "/28 and 14"], 0, "6 subnets need 3 borrowed bits (2³ = 8): /27, 2⁵ − 2 = 30 hosts.", "num"],
    ["cn-ip", "Which address is private?", ["172.32.1.1", "192.169.1.1", "10.200.5.5", "11.0.0.1"], 2, "Private ranges: 10/8, 172.16–31, 192.168/16."],
    ["cn-ip", "Match the protocol with its function:\n(a) ARP (b) DHCP (c) ICMP (d) NAT\n(i) Error reporting / ping (ii) IP → MAC resolution (iii) Private ↔ public address translation (iv) Automatic IP configuration", ["a-ii, b-iv, c-i, d-iii", "a-iv, b-ii, c-i, d-iii", "a-ii, b-i, c-iv, d-iii", "a-ii, b-iv, c-iii, d-i"], 0, "ARP resolves MAC; DHCP configures; ICMP reports errors; NAT translates.", "match"],
    ["cn-ip", "Arrange the DHCP message sequence:\n1. Request  2. Offer  3. Acknowledge  4. Discover", ["4, 2, 1, 3", "2, 4, 1, 3", "4, 1, 2, 3", "1, 2, 4, 3"], 0, "DORA: Discover, Offer, Request, Acknowledge.", "order"],
    ["cn-ip", "Consider the statements:\nI. IPv6 addresses are 128 bits long.\nII. IPv6 has broadcast addresses.\nIII. The IPv6 base header has a fixed length of 40 bytes.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "IPv6 has no broadcast (uses multicast/anycast).", "stmt"],
    ["cn-ip", `Assertion (A): RIP is not suitable for large networks.\nReason (R): RIP limits a path to 15 hops and converges slowly (count-to-infinity).`, AR_OPTIONS, 0, "The hop limit and slow convergence are exactly why RIP does not scale — R explains A.", "ar"],
    ["cn-ip", "OSPF finds shortest paths using:", ["Bellman-Ford", "Dijkstra", "Floyd-Warshall", "Prim"], 1, "OSPF is link-state; each router runs Dijkstra on the full topology."],
    ["cn-ip", "The subnet mask for /22 is:", ["255.255.252.0", "255.255.248.0", "255.255.254.0", "255.255.255.252"], 0, "22 ones = 255.255.11111100.0 = 255.255.252.0.", "num"],

    // Transport
    ["cn-transport", "Go-Back-N with 3-bit sequence numbers: maximum sender window size is:", ["3", "4", "7", "8"], 2, "GBN window ≤ 2ᵏ − 1 = 7.", "num"],
    ["cn-transport", "Selective Repeat with 4-bit sequence numbers: maximum window size is:", ["7", "8", "15", "16"], 1, "SR window ≤ 2ᵏ⁻¹ = 8.", "num"],
    ["cn-transport", "Frame size 2000 bits, link 1 Mbps, one-way propagation delay 4 ms. Stop-and-Wait efficiency is:", ["20%", "33.3%", "50%", "80%"], 0, "Tt = 2 ms, a = 4/2 = 2, η = 1/(1 + 2a) = 1/5 = 20%.", "num"],
    ["cn-transport", "TCP slow start: threshold 16, cwnd starts at 1 MSS. After how many RTTs does cwnd first reach 16?", ["3", "4", "5", "16"], 1, "1 → 2 → 4 → 8 → 16: four doublings.", "num"],
    ["cn-transport", "Consider the statements:\nI. UDP header is 8 bytes.\nII. TCP provides in-order delivery.\nIII. DNS queries normally use TCP.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "DNS queries normally use UDP port 53 (TCP for zone transfers and large replies).", "stmt"],
    ["cn-transport", "Arrange the TCP three-way handshake:\n1. ACK  2. SYN  3. SYN+ACK", ["2, 3, 1", "3, 2, 1", "2, 1, 3", "1, 2, 3"], 0, "SYN → SYN-ACK → ACK.", "order"],
    ["cn-transport", `Assertion (A): Video calls usually use UDP.\nReason (R): UDP has no retransmission delay, and late packets are useless for real-time media.`, AR_OPTIONS, 0, "Low latency matters more than reliability for live media — R explains A.", "ar"],
    ["cn-transport", "On receiving 3 duplicate ACKs, TCP Reno:", ["Resets cwnd to 1", "Performs fast retransmit and halves the window", "Closes the connection", "Doubles the window"], 1, "Fast retransmit + fast recovery: threshold = cwnd/2, continue with congestion avoidance."],
    ["cn-transport", "Client ISN = 500. After SYN, what is the acknowledgement number in the server's SYN-ACK?", ["500", "501", "1000", "0"], 1, "SYN consumes one sequence number, so ack = 501.", "num"],
    ["cn-transport", "Match:\n(a) Flow control (b) Congestion control (c) Error control (d) Multiplexing\n(i) Port numbers (ii) Receiver window (rwnd) (iii) Congestion window (cwnd) (iv) Checksum + retransmission", ["a-ii, b-iii, c-iv, d-i", "a-iii, b-ii, c-iv, d-i", "a-ii, b-iv, c-iii, d-i", "a-i, b-iii, c-iv, d-ii"], 0, "rwnd = flow control; cwnd = congestion control; checksum/ARQ = error control; ports = multiplexing.", "match"],

    // Data link
    ["cn-datalink", "Data 1101011011, generator x⁴ + x + 1 (10011). The CRC remainder is:", ["1110", "0111", "1011", "1001"], 0, "Append 4 zeros and divide by 10011 using XOR: remainder 1110 (classic textbook example).", "num"],
    ["cn-datalink", "How many parity bits are needed for Hamming code with 7 data bits?", ["3", "4", "5", "6"], 1, "2ʳ ≥ m + r + 1 → r = 4 (16 ≥ 12).", "num"],
    ["cn-datalink", "The maximum throughput of slotted ALOHA is about:", ["18.4%", "36.8%", "50%", "100%"], 1, "Slotted ALOHA S_max = 1/e ≈ 0.368.", "num"],
    ["cn-datalink", "For CSMA/CD on a 100 Mbps link with maximum round-trip delay 5.12 µs, the minimum frame size is:", ["64 bytes", "512 bytes", "128 bytes", "32 bytes"], 0, "Frame ≥ bandwidth × RTT = 10⁸ × 5.12 × 10⁻⁶ = 512 bits = 64 bytes.", "num"],
    ["cn-datalink", "Consider the statements:\nI. A MAC address is 48 bits.\nII. Wi-Fi uses CSMA/CD.\nIII. The maximum Ethernet payload is 1500 bytes.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "Wi-Fi uses CSMA/CA (collisions cannot be detected reliably over radio).", "stmt"],
    ["cn-datalink", `Assertion (A): Bit stuffing inserts a 0 after five consecutive 1s in the data.\nReason (R): It prevents the flag pattern 01111110 from appearing inside the data.`, AR_OPTIONS, 0, "The inserted 0 is exactly to stop the flag sequence appearing in the payload — R explains A.", "ar"],
    ["cn-datalink", "A Hamming code with minimum distance 5 can correct up to how many bit errors?", ["1", "2", "4", "5"], 1, "Corrects ⌊(d − 1)/2⌋ = 2 errors (detects d − 1 = 4).", "num"],
    ["cn-datalink", "Match the IEEE standard with the technology:\n(a) 802.3 (b) 802.11 (c) 802.15.1 (d) 802.1Q\n(i) Bluetooth (ii) VLAN tagging (iii) Ethernet (iv) Wi-Fi", ["a-iii, b-iv, c-i, d-ii", "a-iv, b-iii, c-i, d-ii", "a-iii, b-i, c-iv, d-ii", "a-iii, b-iv, c-ii, d-i"], 0, "802.3 Ethernet, 802.11 Wi-Fi, 802.15.1 Bluetooth, 802.1Q VLAN.", "match"],
    ["cn-datalink", "The data link sub-layer that decides which station may transmit on a shared medium is:", ["LLC", "MAC", "Network", "Physical"], 1, "Medium Access Control handles channel access (ALOHA, CSMA)."],
    ["cn-datalink", "A single even-parity bit can detect:", ["All burst errors", "Any odd number of bit errors", "Any even number of bit errors", "And correct one bit error"], 1, "Parity changes when an odd number of bits flip; even numbers of errors go undetected."],

    // Application layer
    ["cn-app", "Match the protocol with its default port:\n(a) SSH (b) SMTP (c) DNS (d) HTTPS\n(i) 53 (ii) 22 (iii) 443 (iv) 25", ["a-ii, b-iv, c-i, d-iii", "a-iv, b-ii, c-i, d-iii", "a-ii, b-i, c-iv, d-iii", "a-ii, b-iv, c-iii, d-i"], 0, "SSH 22, SMTP 25, DNS 53, HTTPS 443.", "match"],
    ["cn-app", "Which protocol keeps e-mail on the server and synchronises it across devices?", ["POP3", "SMTP", "IMAP", "MIME"], 2, "IMAP (port 143) keeps mail on the server."],
    ["cn-app", "Which DNS record maps a name to an IPv6 address?", ["A", "AAAA", "MX", "PTR"], 1, "AAAA (quad-A) holds IPv6; A holds IPv4; PTR does reverse lookup."],
    ["cn-app", "Consider the statements:\nI. HTTP is stateless.\nII. FTP uses separate connections for control and data.\nIII. Telnet encrypts the session.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "Telnet sends everything in plain text; SSH is the encrypted replacement.", "stmt"],
    ["cn-app", "The HTTP status code meaning 'resource not found' is:", ["200", "301", "403", "404"], 3, "404 Not Found; 403 Forbidden; 301 Moved Permanently."],
    ["cn-app", `Assertion (A): Websites use cookies to keep users logged in.\nReason (R): HTTP does not remember earlier requests by itself.`, AR_OPTIONS, 0, "Because HTTP is stateless, cookies/sessions carry the state — R explains A.", "ar"],
    ["cn-app", "Arrange the DNS hierarchy from top to bottom:\n1. Second-level domain (sbi)  2. Root  3. Host (www)  4. Top-level domain (.in / .co.in)", ["2, 4, 1, 3", "4, 2, 1, 3", "2, 1, 4, 3", "3, 1, 4, 2"], 0, "Root → TLD → second-level domain → host.", "order"],
    ["cn-app", "Which protocol is used to manage and monitor network devices?", ["SNMP", "SMTP", "NTP", "TFTP"], 0, "Simple Network Management Protocol (UDP 161/162)."],
    ["cn-app", "Which HTTP method is idempotent and used to replace a resource completely?", ["POST", "PUT", "PATCH", "CONNECT"], 1, "PUT replaces the resource; repeating it gives the same result."],
    ["cn-app", "DHCP uses which transport protocol and ports?", ["TCP 67/68", "UDP 67/68", "UDP 53", "TCP 20/21"], 1, "DHCP server 67, client 68, over UDP."],
  ],
};
